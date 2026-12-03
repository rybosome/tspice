{
  "variables": {
    "tspice_cspice_dir": "<!(node ../../../scripts/print-cspice-dir.mjs)",
    "tspice_native_generated_dir": "<!(node \"<(module_root_dir)/scripts/write-cspice-stamp.mjs\" \"<(tspice_cspice_dir)\")"
  },
  "targets": [
    {
      "target_name": "tspice_backend_node",
      "sources": [
        "generated/inquire.c",
        "generated/rdtext.c",
        "generated/rdtext_c.c",
        "<!@(node ../../../scripts/stage-aberration-cache.mjs)",
        "generated/illum.c",
        "generated/subpt.c",
        "generated/subsol.c",
        "generated/srfxpt.c",
        "generated/limb_pl02.c",
        "generated/term_pl02.c",
        "generated/subsol_pl02.c",
        "generated/dskx02_c.c",
        "generated/inedpl_c.c",
        "generated/edlimb_c.c",
        "generated/zzgfsavh_c.c",
        "generated/uddf_c.c",
        "src/addon.cc",
        "generated/inedpl.c",
        "generated/npelpt.c",
        "generated/npedln.c",
        "src/addon_common.cc",
        "src/cell_handles.cc",
        "src/domains/kernels.cc",
        "src/domains/kernel_pool.cc",
        "src/domains/ek.cc",
        "src/domains/time.cc",
        "src/domains/ids_names.cc",
        "src/domains/frames.cc",
        "src/domains/ephemeris.cc",
        "src/domains/geometry.cc",
        "src/domains/geometry_gf.cc",
        "src/domains/strings.cc",
        "src/domains/coords_vectors.cc",
        "src/domains/file_io.cc",
        "src/domains/error.cc",
        "src/domains/cells_windows.cc",
        "src/domains/dsk.cc",
        "../../backend-shim-c/src/errors.c",
        "../../backend-shim-c/src/handle_validation.c",
        "../../backend-shim-c/src/domains/kernels.c",
        "../../backend-shim-c/src/domains/kernel_pool.c",
        "../../backend-shim-c/src/domains/ek.c",
        "../../backend-shim-c/src/domains/time.c",
        "../../backend-shim-c/src/domains/ids_names.c",
        "../../backend-shim-c/src/domains/frames.c",
        "../../backend-shim-c/src/domains/ephemeris.c",
        "../../backend-shim-c/src/domains/geometry.c",
        "../../backend-shim-c/src/domains/geometry_gf.c",
        "../../backend-shim-c/src/domains/strings.c",
        "../../backend-shim-c/src/domains/coords_vectors.c",
        "../../backend-shim-c/src/domains/file_io.c",
        "../../backend-shim-c/src/domains/cells_windows.c",
        "../../backend-shim-c/src/domains/dsk.c"
      ],
      "include_dirs": [
        "<!(node -p \"require('node-addon-api').include_dir\")",
        "<(tspice_cspice_dir)/include",
        "../../backend-shim-c/include",
        "<(tspice_native_generated_dir)"
      ],
      "dependencies": ["<!(node -p \"require('node-addon-api').gyp\")"],
      "defines": ["NODE_ADDON_API_DISABLE_CPP_EXCEPTIONS", "NON_UNIX_STDIO"],
      "libraries": [
        "<(tspice_cspice_dir)/lib/cspice.a",
        "<(tspice_cspice_dir)/lib/csupport.a"
      ],
      "conditions": [
        ["OS=='linux'", { "libraries": ["-lm"] }]
      ],
      "cflags_c": ["-std=gnu11"],
      "cflags": ["-fno-exceptions"],
      "cflags_cc": ["-std=c++17", "-fno-exceptions"]
    },
    {
      "target_name": "tspice_backend_node_test",
      "sources": [
        "src/test_addon.cc",
        "src/test_exports.cc"
      ],
      "include_dirs": [
        "<!(node -p \"require('node-addon-api').include_dir\")",
        "../../backend-shim-c/include",
        "<(tspice_native_generated_dir)"
      ],
      "dependencies": ["<!(node -p \"require('node-addon-api').gyp\")"],
      "defines": ["NODE_ADDON_API_DISABLE_CPP_EXCEPTIONS"],
      "cflags": ["-fno-exceptions"],
      "cflags_cc": ["-std=c++17", "-fno-exceptions"]
    }
  ]
}
