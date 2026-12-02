// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-cfab415413ad.js');self.addEventListener('install',()=>self.skipWaiting());