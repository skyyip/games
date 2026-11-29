// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7032c8c36b3c.js');self.addEventListener('install',()=>self.skipWaiting());