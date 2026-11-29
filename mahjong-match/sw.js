// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-482d917f546c.js');self.addEventListener('install',()=>self.skipWaiting());