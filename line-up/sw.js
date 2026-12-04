// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-faf02f380f7c.js');self.addEventListener('install',()=>self.skipWaiting());