Backend requirements:
- Docker v26+
- Kata Containers

The kata runtime needs to be added to docker's daemon.json (likely at `/etc/docker/daemon.json`):
```
{
  "runtimes": {
    "kata": {
      "runtimeType": "/opt/kata/runtime-rs/bin/containerd-shim-kata-v2",
      "options": {
        "ConfigPath": "/opt/kata/share/defaults/kata-containers/configuration-fc.toml"
      }
    }
  }
}
```

If the server complains that an image is missing, us `docker pull` to pull the image
