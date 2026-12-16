import * as cdk from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import type { ParamProps } from '../cdk/lib/type';
import { VpcStack } from '../cdk/lib/vpc-stack';

function synthesize(sshIngressCidr?: ParamProps['sshIngressCidr']): Template {
  const app = new cdk.App();
  const stack = new VpcStack(app, 'dev-plat-Vpc', { env: 'dev', prefix: 'dev-plat', sshIngressCidr });
  return Template.fromStack(stack);
}

const groupName = 'dev-plat-SecurityGroupPub';

test('synthesizes the existing VPC, public and private subnet groups, and their egress routes', () => {
  const template = synthesize(false);

  template.resourceCountIs('AWS::EC2::VPC', 1);
  template.hasResourceProperties('AWS::EC2::VPC', {
    Tags: Match.arrayWith([{ Key: 'Name', Value: 'dev-plat-Vpc' }]),
  });
  template.resourceCountIs('AWS::EC2::Subnet', 4);
  for (const group of ['pub', 'pri']) {
    const subnets = template.findResources('AWS::EC2::Subnet', {
      Properties: { Tags: Match.arrayWith([{ Key: 'aws-cdk:subnet-name', Value: group }]) },
    });
    expect(Object.keys(subnets)).toHaveLength(2);
  }
  template.resourceCountIs('AWS::EC2::InternetGateway', 1);
  template.resourceCountIs('AWS::EC2::NatGateway', 2);
  template.hasResourceProperties('AWS::EC2::Route', {
    DestinationCidrBlock: '0.0.0.0/0',
    GatewayId: Match.anyValue(),
  });
  template.hasResourceProperties('AWS::EC2::Route', {
    DestinationCidrBlock: '0.0.0.0/0',
    NatGatewayId: Match.anyValue(),
  });
});

test.each([
  [undefined, '0.0.0.0/0'],
  ['203.0.113.10/32', '203.0.113.10/32'],
])('adds only the expected SSH source when sshIngressCidr is %p', (option, expected) => {
  const template = synthesize(option);
  template.hasResourceProperties('AWS::EC2::SecurityGroup', {
    GroupName: groupName,
    SecurityGroupIngress: Match.exact([
      Match.objectLike({ CidrIp: expected, IpProtocol: 'tcp', FromPort: 22, ToPort: 22 }),
    ]),
  });
  template.resourceCountIs('AWS::EC2::SecurityGroupIngress', 0);
});

test('retains the public security group but omits SSH ingress when disabled', () => {
  const template = synthesize(false);
  template.hasResourceProperties('AWS::EC2::SecurityGroup', {
    GroupName: groupName,
    SecurityGroupIngress: Match.absent(),
  });
  template.resourceCountIs('AWS::EC2::SecurityGroupIngress', 0);
});

test('rejects an invalid CIDR before synthesizing a template', () => {
  expect(() => synthesize('203.0.113.10/24')).toThrow('IPv4 network CIDR');
});
