// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-195279021657.js');self.addEventListener('install',()=>self.skipWaiting());