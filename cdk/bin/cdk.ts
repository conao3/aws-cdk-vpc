import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { parseVpcContext } from '../lib/context';
import { VpcStack } from '../lib/vpc-stack';

const app = new cdk.App();
const param = parseVpcContext(
  app.node.tryGetContext('env'),
  app.node.tryGetContext('param'),
  app.node.tryGetContext('sshIngressCidr'),
);

new VpcStack(app, `${param.prefix}-Vpc`, param);
