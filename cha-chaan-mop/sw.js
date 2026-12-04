// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-64417d11851e.js');self.addEventListener('install',()=>self.skipWaiting());