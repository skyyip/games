// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-bf5afcc3f785.js');self.addEventListener('install',()=>self.skipWaiting());