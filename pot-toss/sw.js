// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-22294b4c231a.js');self.addEventListener('install',()=>self.skipWaiting());