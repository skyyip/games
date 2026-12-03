// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-bce60d590100.js');self.addEventListener('install',()=>self.skipWaiting());