// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-595d98f9d26c.js');self.addEventListener('install',()=>self.skipWaiting());