// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-a524ee761eba.js');self.addEventListener('install',()=>self.skipWaiting());