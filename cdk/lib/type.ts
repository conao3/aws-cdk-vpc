export interface ParamProps {
  env: string;
  prefix: string;
  /** IPv4 CIDR allowed to reach TCP port 22, false to disable SSH, or omitted for the legacy rule. */
  sshIngressCidr?: string | false;
}
