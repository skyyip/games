// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9c4b38e8b462.js');self.addEventListener('install',()=>self.skipWaiting());