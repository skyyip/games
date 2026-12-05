// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-e8ead179468c.js');self.addEventListener('install',()=>self.skipWaiting());