// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-56a2342075ca.js');self.addEventListener('install',()=>self.skipWaiting());