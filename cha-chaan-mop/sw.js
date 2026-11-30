// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-78363031b2c2.js');self.addEventListener('install',()=>self.skipWaiting());