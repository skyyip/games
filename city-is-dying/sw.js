// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2ff878b066cc.js');self.addEventListener('install',()=>self.skipWaiting());