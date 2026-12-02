// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ff141eb33bef.js');self.addEventListener('install',()=>self.skipWaiting());