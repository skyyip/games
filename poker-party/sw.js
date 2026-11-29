// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-43c88343f92b.js');self.addEventListener('install',()=>self.skipWaiting());