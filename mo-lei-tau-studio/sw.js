// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-3eb4436d0dba.js');self.addEventListener('install',()=>self.skipWaiting());