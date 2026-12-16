import { isIPv4 } from 'node:net';
import type { ParamProps } from './type';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseSshIngressCidr(value: unknown): ParamProps['sshIngressCidr'] {
  if (value === undefined || value === false) {
    return value;
  }
  if (value === 'off') {
    return false;
  }
  if (typeof value === 'string') {
    const [address, length, extra] = value.split('/');
    if (extra === undefined && isIPv4(address) && /^(?:[0-9]|[12][0-9]|3[0-2])$/.test(length)) {
      const addressNumber = address.split('.').reduce((result, octet) => result * 256 + Number(octet), 0);
      if (addressNumber % 2 ** (32 - Number(length)) === 0) {
        return value;
      }
    }
  }
  throw new Error('sshIngressCidr must be an IPv4 network CIDR (such as 203.0.113.10/32) or "off".');
}

export function parseVpcContext(env: unknown, settings: unknown, sshIngressCidr?: unknown): ParamProps {
  if (env === undefined || env === '') {
    throw new Error('Missing CDK context "env". Pass -c env=dev.');
  }
  if (typeof env !== 'string' || !/^[A-Za-z][A-Za-z0-9-]*$/.test(env)) {
    throw new Error('CDK context "env" must start with a letter and contain only letters, digits, or hyphens.');
  }

  const defaultSettings = isRecord(settings) ? settings.default : undefined;
  const basePrefix = isRecord(defaultSettings) ? defaultSettings.prefix : undefined;
  if (typeof basePrefix !== 'string' || !/^[A-Za-z0-9-]+$/.test(basePrefix)) {
    throw new Error('CDK context "param.default.prefix" must contain only letters, digits, or hyphens.');
  }

  const prefix = `${env}-${basePrefix}`;
  if (`${prefix}-Vpc`.length > 128) {
    throw new Error('The resulting CDK stack name must be at most 128 characters.');
  }

  return { env, prefix, sshIngressCidr: parseSshIngressCidr(sshIngressCidr) };
}
