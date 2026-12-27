<p align="center"><img src="docs/assets/banner.png" alt="aws-cdk-vpc: Provision a VPC with public and private subnets using AWS CDK" width="880"></p>
<p align="center"><strong>Provision a VPC with public and private subnets using AWS CDK</strong></p>
<p align="center"><a href="LICENSE"><img src="https://img.shields.io/github/license/conao3/aws-cdk-vpc" alt="License"></a> <a href="https://github.com/conao3/aws-cdk-vpc/stargazers"><img src="https://img.shields.io/github/stars/conao3/aws-cdk-vpc?style=flat" alt="GitHub stars"></a></p>

Setting up a multi-AZ AWS VPC with public and private subnets, NAT egress, and locked-down SSH ingress involves repetitive CloudFormation wiring. `aws-cdk-vpc` is an AWS CDK v2 TypeScript app (`aws-cdk-lib` 2.x) that defines this baseline network stack in code with Jest verification. Pass an environment name and optional SSH CIDR at synth or deploy time to generate environment-scoped resources.

## Quick Start

Install dependencies with `pnpm` and synthesize the CloudFormation template for a target environment (`-c env=<env>` is required):

```bash
git clone https://github.com/conao3/aws-cdk-vpc.git
cd aws-cdk-vpc
pnpm install
pnpm cdk synth -c env=dev
```

To allow SSH ingress from a specific CIDR block on the public security group:

```bash
pnpm cdk synth -c env=dev -c sshIngressCidr=203.0.113.0/24
```

## Provisioned Topology

Running `pnpm cdk synth -c env=dev` produces a CloudFormation stack containing:

- **1 VPC** named with `param.default.prefix` and the supplied `env` context value.
- **2 public subnets** (`pub`) routed through **1 Internet Gateway**.
- **2 private subnets** (`pri`) with outbound internet access through **2 NAT Gateways**.
- **1 public security group** accepting optional SSH ingress via `-c sshIngressCidr=<cidr>`.

## Configuration and Scripts

| Parameter / Script | Purpose |
| --- | --- |
| `-c env=<env>` | Required CDK context selecting the target environment |
| `param.default.prefix` | Resource naming prefix configured in CDK context |
| `-c sshIngressCidr=<cidr>` | Optional CIDR block for SSH access on the public security group |
| `pnpm build` | Compile TypeScript sources |
| `pnpm check` | Run static checks |
| `pnpm test` | Run Jest stack assertion tests |
| `pnpm cdk synth -c env=dev` | Synthesize the CloudFormation template |

## License

Licensed under the [Apache License 2.0](LICENSE).
