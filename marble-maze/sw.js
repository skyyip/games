// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-0c171ea0895c.js');self.addEventListener('install',()=>self.skipWaiting());