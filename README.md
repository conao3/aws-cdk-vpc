<p align="center">
  <img src="docs/assets/banner.png" alt="aws-cdk-vpc: Provision a VPC with public and private subnets using AWS CDK" width="880">
</p>

<p align="center"><strong>Provision a VPC with public and private subnets using AWS CDK</strong></p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/conao3/aws-cdk-vpc" alt="License"></a>
  <a href="https://github.com/conao3/aws-cdk-vpc/stargazers"><img src="https://img.shields.io/github/stars/conao3/aws-cdk-vpc?style=flat" alt="GitHub stars"></a>
</p>

<p align="center">
  <a href="#overview">Overview</a> |
  <a href="#prerequisites">Prerequisites</a> |
  <a href="#installation">Installation</a> |
  <a href="#configuration">Configuration</a> |
  <a href="#deployment">Deployment</a> |
  <a href="#useful-commands">Useful Commands</a> |
  <a href="#license">License</a>
</p>

<h1>aws-cdk-vpc</h1>

## Overview

This AWS CDK app (TypeScript) defines a VPC with:

- VPC with configurable naming prefix
- Public subnets with internet access
- Private subnets with NAT egress
- A public-resource security group with configurable inbound SSH

## Prerequisites

- Node.js 26 or later
- pnpm (the version is pinned in `package.json`)
- AWS credentials for operations against an AWS account; synthesis with `--no-lookups` and tests do not require them

## Installation

```bash
pnpm install
```

## Configuration

Pass `-c env=dev` to choose the environment label. The stack name is
`<env>-<prefix>-Vpc`, where `prefix` comes from `context.param.default.prefix`
in `cdk.json` (default: `plat`). The label does not select an AWS account or region.

For compatibility, the public-resource security group allows TCP port 22 from
all IPv4 addresses when no option is specified. Before deploying, disable SSH
if it is not needed, or restrict it to a trusted IPv4 network:

```bash
pnpm cdk synth -c env=dev -c sshIngressCidr=off --no-lookups
pnpm cdk synth -c env=dev -c sshIngressCidr=203.0.113.10/32 --no-lookups
```

Replace the example address with your trusted network. Use a network-aligned
IPv4 CIDR (for example, `203.0.113.0/24`, not `203.0.113.10/24`).
The `off` setting keeps the security group but removes this SSH rule.
Use the same context options in deployment and subsequent operations. If you
instantiate `VpcStack` directly, set `sshIngressCidr` to the CIDR or to `false`.

## Deployment

Deploy the stack with an environment context:

```bash
pnpm cdk deploy -c env=dev -c sshIngressCidr=off
```

To use a specific AWS profile:

```bash
pnpm cdk deploy -c env=dev -c sshIngressCidr=off --profile <profile-name>
```

## Useful Commands

| Command | Description |
|---------|-------------|
| `pnpm build` | Compile TypeScript to JavaScript |
| `pnpm check` | Type-check TypeScript without emitting JavaScript |
| `pnpm watch` | Watch for changes and compile |
| `pnpm test` | Run offline unit and synthesis tests |
| `pnpm cdk diff -c env=dev -c sshIngressCidr=off` | Compare deployed stack with current state |
| `pnpm cdk synth -c env=dev -c sshIngressCidr=off --no-lookups` | Emit the synthesized CloudFormation template |
| `pnpm cdk destroy -c env=dev -c sshIngressCidr=off` | Remove the deployed stack |

## License

Apache-2.0
