# Setup

Dispatcher requirements:
- Docker v26+
- Kata Containers

The kata runtime needs to be added to Docker's daemon.json (likely at `/etc/docker/daemon.json`).<br>
Add `kata` to your `runtimes` like this:
```json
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

# Troubleshooting

If the server reports that an image is missing, use `docker pull` to pull the image.
