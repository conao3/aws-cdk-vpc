import { parseSshIngressCidr, parseVpcContext } from '../cdk/lib/context';

const settings = { default: { prefix: 'plat' } };

describe('CDK context', () => {
  test('keeps the existing environment and prefix convention for arbitrary environments', () => {
    expect(parseVpcContext('qa-2', settings)).toEqual({ env: 'qa-2', prefix: 'qa-2-plat' });
  });

  test.each([undefined, ''])('tells the caller how to supply env when it is %p', (env) => {
    expect(() => parseVpcContext(env, settings)).toThrow('Pass -c env=dev');
  });

  test.each([null, 123, [], 'dev env', '123', 'dev_test'])('rejects an invalid environment: %p', (env) => {
    expect(() => parseVpcContext(env, settings)).toThrow('CDK context "env"');
  });

  test.each([undefined, null, { default: [] }, { default: {} }, { default: { prefix: 'bad prefix' } }])(
    'rejects malformed naming context: %p',
    (invalid) => {
      expect(() => parseVpcContext('dev', invalid)).toThrow('param.default.prefix');
    },
  );

  test('enforces the CloudFormation stack-name length limit', () => {
    expect(parseVpcContext('a'.repeat(119), settings).prefix).toHaveLength(124);
    expect(() => parseVpcContext('a'.repeat(120), settings)).toThrow('at most 128 characters');
  });

  test.each([
    ['off', false],
    ['203.0.113.0/24', '203.0.113.0/24'],
  ])('passes the SSH option %p to the stack as %p', (value, expected) => {
    expect(parseVpcContext('dev', settings, value).sshIngressCidr).toBe(expected);
  });
});

describe('SSH ingress CIDR', () => {
  test.each(['0.0.0.0/0', '10.2.0.0/16', '203.0.113.10/32'])('accepts %s', (cidr) => {
    expect(parseSshIngressCidr(cidr)).toBe(cidr);
  });

  test.each([
    '', '203.0.113.10', '203.0.113.10/33', '203.0.113.10/24', '203.0.113.0/24/extra',
    '203.0.113.256/32', '2001:db8::/32', '203.0.113.010/32', '203.0.113.10/032',
    '203.0.113.10/-1', '203.0.113.10/32 ', true, null,
  ])('rejects %p rather than falling back to open SSH', (cidr) => {
    expect(() => parseSshIngressCidr(cidr)).toThrow('IPv4 network CIDR');
  });
});
