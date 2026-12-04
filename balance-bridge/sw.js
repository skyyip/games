// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-94328101f56f.js');self.addEventListener('install',()=>self.skipWaiting());