// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-37b87175658b.js');self.addEventListener('install',()=>self.skipWaiting());