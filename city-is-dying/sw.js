// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2aac9db59e4e.js');self.addEventListener('install',()=>self.skipWaiting());