// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-e865fb33eeac.js');self.addEventListener('install',()=>self.skipWaiting());