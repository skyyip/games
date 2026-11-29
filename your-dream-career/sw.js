// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8ed488b21573.js');self.addEventListener('install',()=>self.skipWaiting());