// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-82195cc70ff3.js');self.addEventListener('install',()=>self.skipWaiting());