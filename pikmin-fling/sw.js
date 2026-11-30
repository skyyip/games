// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-d39344d9bfa5.js');self.addEventListener('install',()=>self.skipWaiting());