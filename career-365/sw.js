// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1d45e680dba2.js');self.addEventListener('install',()=>self.skipWaiting());