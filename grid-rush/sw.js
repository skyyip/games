// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f40c821b083c.js');self.addEventListener('install',()=>self.skipWaiting());