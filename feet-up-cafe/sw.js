// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-69643be7c44c.js');self.addEventListener('install',()=>self.skipWaiting());