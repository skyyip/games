// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-0abd1d53c164.js');self.addEventListener('install',()=>self.skipWaiting());