// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-bb58026621bb.js');self.addEventListener('install',()=>self.skipWaiting());