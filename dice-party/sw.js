// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7d4b3a534e94.js');self.addEventListener('install',()=>self.skipWaiting());