// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9544e99a4740.js');self.addEventListener('install',()=>self.skipWaiting());