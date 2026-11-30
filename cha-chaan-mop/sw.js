// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1db29cd70a72.js');self.addEventListener('install',()=>self.skipWaiting());