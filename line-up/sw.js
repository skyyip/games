// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-03127195ef8f.js');self.addEventListener('install',()=>self.skipWaiting());