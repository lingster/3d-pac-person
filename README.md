# 3d-pac-person

This repo is designed to demostrate how to build out a simple game using a purely 
Qwen3.8-27b locally run model. 

I use opencode as my agentic harness. 

17 Aug
------
The initial prompt1.md failed mid way, looks like I didn't configure opencode to let it 
know what the max output limit is. easily fixed in opencode.json:

```
 "provider": {
     "llama-cpp": {
      "name": "llama-cpp",
      "models": {
        "qwen3.8-27b": {
          "_launch": true,
          "name": "qwen3.8-27b",
          "options": {
            "reasoningEffort": "medium",
            "limit": {
              "output": 65535
            }
          }
        }
      },
      "options": {
        "baseURL": "http://127.0.0.1:8123/v1",
        "apiKey": "sk-no-key-required"
      }
    },
```

Just to give the model a helping hand, I've setup pacman folder to be initialised with a blank sveltekit project. 
