// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-626a828f0e94.js');self.addEventListener('install',()=>self.skipWaiting());