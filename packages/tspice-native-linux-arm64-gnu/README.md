# @rybosome/tspice-native-linux-arm64-gnu

Prebuilt tspice Node addon for AArch64 Linux with glibc. The release workflow
builds on Ubuntu 22.04 ARM64. That distribution's glibc 2.35 and system C++
runtime are the support baseline.

Install `@rybosome/tspice` with optional dependencies enabled. The native
backend loads this package automatically when you create a client with
`spiceClients.toSync({ backend: "node" })`. The package exports `bindingPath`,
the absolute path to its bundled Node addon.

The addon links to CSPICE built from pinned NAIF sources. See [NOTICE](./NOTICE)
and the [CSPICE disclosure](https://github.com/rybosome/tspice/blob/main/docs/cspice-naif-disclosure.md).
The [contributor map](https://github.com/rybosome/tspice/blob/main/docs/how-to-be-effective.md#cspice-and-backend-artifacts)
describes building the toolkit from source.
