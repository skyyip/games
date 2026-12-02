// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-969fd58f5804.js');self.addEventListener('install',()=>self.skipWaiting());