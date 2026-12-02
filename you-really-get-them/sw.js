// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ca94940803ac.js');self.addEventListener('install',()=>self.skipWaiting());