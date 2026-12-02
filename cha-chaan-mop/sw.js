// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-73762c8e735c.js');self.addEventListener('install',()=>self.skipWaiting());