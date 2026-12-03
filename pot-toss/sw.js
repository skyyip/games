// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4692678b2187.js');self.addEventListener('install',()=>self.skipWaiting());