// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-b0a17f29049a.js');self.addEventListener('install',()=>self.skipWaiting());