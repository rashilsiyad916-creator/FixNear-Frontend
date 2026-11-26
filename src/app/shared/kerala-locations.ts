export interface KeralaLocation {
  name: string;
  district: string;
  lat?: number;
  lng?: number;
  aliases?: string[];
}

// Curated Kerala locations (district HQs, cities, municipalities, towns, key localities across all 14 districts)
export const KERALA_LOCATIONS: KeralaLocation[] = [
  // Thiruvananthapuram
  { name: 'Thiruvananthapuram', district: 'Thiruvananthapuram', lat: 8.5241, lng: 76.9366, aliases: ['Trivandrum', 'TVM'] },
  { name: 'Kovalam', district: 'Thiruvananthapuram', lat: 8.4004, lng: 76.9787 },
  { name: 'Neyyattinkara', district: 'Thiruvananthapuram', lat: 8.3988, lng: 77.0859 },
  { name: 'Attingal', district: 'Thiruvananthapuram', lat: 8.6950, lng: 76.8154 },
  { name: 'Varkala', district: 'Thiruvananthapuram', lat: 8.7379, lng: 76.7163 },
  { name: 'Nedumangad', district: 'Thiruvananthapuram', lat: 8.6034, lng: 77.0014 },
  { name: 'Kazhakoottam', district: 'Thiruvananthapuram', lat: 8.5650, lng: 76.8730 },
  { name: 'Technopark', district: 'Thiruvananthapuram', lat: 8.5580, lng: 76.8810 },
  { name: 'Pattom', district: 'Thiruvananthapuram', lat: 8.5210, lng: 76.9420 },
  { name: 'Peroorkada', district: 'Thiruvananthapuram', lat: 8.5370, lng: 76.9660 },
  { name: 'Vizhinjam', district: 'Thiruvananthapuram', lat: 8.3830, lng: 76.9910 },
  { name: 'Poovar', district: 'Thiruvananthapuram', lat: 8.3190, lng: 77.0720 },
  { name: 'Balaramapuram', district: 'Thiruvananthapuram', lat: 8.4330, lng: 77.0500 },
  { name: 'Kilimanoor', district: 'Thiruvananthapuram', lat: 8.7650, lng: 76.8800 },
  { name: 'Parassala', district: 'Thiruvananthapuram', lat: 8.3450, lng: 77.1520 },

  // Kollam
  { name: 'Kollam', district: 'Kollam', lat: 8.8932, lng: 76.6141, aliases: ['Quilon'] },
  { name: 'Karunagappally', district: 'Kollam', lat: 9.0590, lng: 76.5350 },
  { name: 'Punalur', district: 'Kollam', lat: 9.0180, lng: 76.9260 },
  { name: 'Paravur', district: 'Kollam', lat: 8.7830, lng: 76.6700 },
  { name: 'Kottarakkara', district: 'Kollam', lat: 9.0000, lng: 76.7670 },
  { name: 'Chavara', district: 'Kollam', lat: 8.9900, lng: 76.5400 },
  { name: 'Anchal', district: 'Kollam', lat: 8.9280, lng: 76.9170 },
  { name: 'Kundara', district: 'Kollam', lat: 8.9650, lng: 76.6800 },
  { name: 'Thenmala', district: 'Kollam', lat: 8.9600, lng: 77.0650 },
  { name: 'Sasthamkotta', district: 'Kollam', lat: 9.0410, lng: 76.6260 },

  // Pathanamthitta
  { name: 'Pathanamthitta', district: 'Pathanamthitta', lat: 9.2648, lng: 76.7870 },
  { name: 'Adoor', district: 'Pathanamthitta', lat: 9.1550, lng: 76.7310 },
  { name: 'Thiruvalla', district: 'Pathanamthitta', lat: 9.3830, lng: 76.5750 },
  { name: 'Ranni', district: 'Pathanamthitta', lat: 9.3860, lng: 76.7870 },
  { name: 'Pandalam', district: 'Pathanamthitta', lat: 9.2250, lng: 76.6790 },
  { name: 'Konni', district: 'Pathanamthitta', lat: 9.2320, lng: 76.8490 },
  { name: 'Mallappally', district: 'Pathanamthitta', lat: 9.4480, lng: 76.6590 },
  { name: 'Sabarimala', district: 'Pathanamthitta', lat: 9.4340, lng: 77.0820 },

  // Alappuzha
  { name: 'Alappuzha', district: 'Alappuzha', lat: 9.4981, lng: 76.3388, aliases: ['Alleppey'] },
  { name: 'Cherthala', district: 'Alappuzha', lat: 9.6840, lng: 76.3350 },
  { name: 'Kayamkulam', district: 'Alappuzha', lat: 9.1720, lng: 76.5010 },
  { name: 'Mavelikkara', district: 'Alappuzha', lat: 9.2590, lng: 76.5560 },
  { name: 'Chengannur', district: 'Alappuzha', lat: 9.3180, lng: 76.6150 },
  { name: 'Haripad', district: 'Alappuzha', lat: 9.2850, lng: 76.4560 },
  { name: 'Ambalappuzha', district: 'Alappuzha', lat: 9.3830, lng: 76.3560 },
  { name: 'Kuttanad', district: 'Alappuzha', lat: 9.4200, lng: 76.4600 },
  { name: 'Edathua', district: 'Alappuzha', lat: 9.3660, lng: 76.4710 },
  { name: 'Mannar', district: 'Alappuzha', lat: 9.3240, lng: 76.5300 },

  // Kottayam
  { name: 'Kottayam', district: 'Kottayam', lat: 9.5916, lng: 76.5222 },
  { name: 'Changanassery', district: 'Kottayam', lat: 9.4420, lng: 76.5360 },
  { name: 'Pala', district: 'Kottayam', lat: 9.7110, lng: 76.6820, aliases: ['Palai'] },
  { name: 'Kanjirappally', district: 'Kottayam', lat: 9.5590, lng: 76.7870 },
  { name: 'Ettumanoor', district: 'Kottayam', lat: 9.6700, lng: 76.5600 },
  { name: 'Vaikom', district: 'Kottayam', lat: 9.7490, lng: 76.3960 },
  { name: 'Erattupetta', district: 'Kottayam', lat: 9.6870, lng: 76.7780 },
  { name: 'Pampady', district: 'Kottayam', lat: 9.5670, lng: 76.6360 },
  { name: 'Kumarakom', district: 'Kottayam', lat: 9.6170, lng: 76.4300 },

  // Idukki
  { name: 'Idukki', district: 'Idukki', lat: 9.8490, lng: 76.9680 },
  { name: 'Thodupuzha', district: 'Idukki', lat: 9.8950, lng: 76.7180 },
  { name: 'Munnar', district: 'Idukki', lat: 10.0889, lng: 77.0595 },
  { name: 'Kattappana', district: 'Idukki', lat: 9.7550, lng: 77.1160 },
  { name: 'Adimali', district: 'Idukki', lat: 10.0110, lng: 76.9560 },
  { name: 'Kumily', district: 'Idukki', lat: 9.6050, lng: 77.1680 },
  { name: 'Nedumkandam', district: 'Idukki', lat: 9.8430, lng: 77.1550 },
  { name: 'Devikulam', district: 'Idukki', lat: 10.0620, lng: 77.1080 },
  { name: 'Peermade', district: 'Idukki', lat: 9.5720, lng: 77.0250, aliases: ['Peerumedu'] },
  { name: 'Painavu', district: 'Idukki', lat: 9.8550, lng: 76.9420 },

  // Ernakulam
  { name: 'Kochi', district: 'Ernakulam', lat: 9.9312, lng: 76.2673, aliases: ['Cochin'] },
  { name: 'Ernakulam', district: 'Ernakulam', lat: 9.9816, lng: 76.2999 },
  { name: 'Aluva', district: 'Ernakulam', lat: 10.1080, lng: 76.3520, aliases: ['Alwaye'] },
  { name: 'Perumbavoor', district: 'Ernakulam', lat: 10.1140, lng: 76.4760 },
  { name: 'Muvattupuzha', district: 'Ernakulam', lat: 9.9890, lng: 76.5790 },
  { name: 'Angamaly', district: 'Ernakulam', lat: 10.1960, lng: 76.3860 },
  { name: 'Kothamangalam', district: 'Ernakulam', lat: 10.0600, lng: 76.6290 },
  { name: 'North Paravur', district: 'Ernakulam', lat: 10.1500, lng: 76.2300, aliases: ['Paravur Ernakulam'] },
  { name: 'Kalamassery', district: 'Ernakulam', lat: 10.0510, lng: 76.3150 },
  { name: 'Thrippunithura', district: 'Ernakulam', lat: 9.9490, lng: 76.3480, aliases: ['Tripunithura'] },
  { name: 'Fort Kochi', district: 'Ernakulam', lat: 9.9650, lng: 76.2420 },
  { name: 'Edappally', district: 'Ernakulam', lat: 10.0270, lng: 76.3080 },
  { name: 'Kakkanad', district: 'Ernakulam', lat: 10.0100, lng: 76.3420 },
  { name: 'Vyttila', district: 'Ernakulam', lat: 9.9670, lng: 76.3180 },
  { name: 'Mattancherry', district: 'Ernakulam', lat: 9.9580, lng: 76.2590 },
  { name: 'Piravom', district: 'Ernakulam', lat: 9.8720, lng: 76.4910 },
  { name: 'Kalady', district: 'Ernakulam', lat: 10.1670, lng: 76.4380 },
  { name: 'Koothattukulam', district: 'Ernakulam', lat: 9.8600, lng: 76.5950 },

  // Thrissur
  { name: 'Thrissur', district: 'Thrissur', lat: 10.5276, lng: 76.2144, aliases: ['Trichur'] },
  { name: 'Guruvayur', district: 'Thrissur', lat: 10.5940, lng: 76.0410 },
  { name: 'Chalakudy', district: 'Thrissur', lat: 10.3070, lng: 76.3370 },
  { name: 'Kodungallur', district: 'Thrissur', lat: 10.2220, lng: 76.1990 },
  { name: 'Irinjalakuda', district: 'Thrissur', lat: 10.3420, lng: 76.2110 },
  { name: 'Kunnamkulam', district: 'Thrissur', lat: 10.6510, lng: 76.0710 },
  { name: 'Chavakkad', district: 'Thrissur', lat: 10.5830, lng: 76.0080 },
  { name: 'Wadakkanchery', district: 'Thrissur', lat: 10.6620, lng: 76.2370 },
  { name: 'Pattambi', district: 'Thrissur', lat: 10.8050, lng: 76.1950 },
  { name: 'Mala', district: 'Thrissur', lat: 10.2400, lng: 76.2630 },
  { name: 'Ollur', district: 'Thrissur', lat: 10.4900, lng: 76.2450 },
  { name: 'Punkunnam', district: 'Thrissur', lat: 10.5380, lng: 76.2050 },

  // Palakkad
  { name: 'Palakkad', district: 'Palakkad', lat: 10.7867, lng: 76.6548, aliases: ['Palghat'] },
  { name: 'Ottapalam', district: 'Palakkad', lat: 10.7740, lng: 76.3780 },
  { name: 'Shoranur', district: 'Palakkad', lat: 10.7610, lng: 76.2700 },
  { name: 'Chittur', district: 'Palakkad', lat: 10.6990, lng: 76.7470, aliases: ['Chittur-Thathamangalam'] },
  { name: 'Mannarkkad', district: 'Palakkad', lat: 10.9940, lng: 76.4610 },
  { name: 'Alathur', district: 'Palakkad', lat: 10.6480, lng: 76.5450 },
  { name: 'Cherpulassery', district: 'Palakkad', lat: 10.8790, lng: 76.3170 },
  { name: 'Pattambi', district: 'Palakkad', lat: 10.8050, lng: 76.1950 },
  { name: 'Malampuzha', district: 'Palakkad', lat: 10.8240, lng: 76.6880 },
  { name: 'Walayar', district: 'Palakkad', lat: 10.8420, lng: 76.8380 },

  // Malappuram
  { name: 'Malappuram', district: 'Malappuram', lat: 11.0510, lng: 76.0711 },
  { name: 'Manjeri', district: 'Malappuram', lat: 11.1200, lng: 76.1200 },
  { name: 'Tirur', district: 'Malappuram', lat: 10.9167, lng: 75.9247 },
  { name: 'Ponnani', district: 'Malappuram', lat: 10.7670, lng: 75.9250 },
  { name: 'Perinthalmanna', district: 'Malappuram', lat: 10.9770, lng: 76.2260 },
  { name: 'Nilambur', district: 'Malappuram', lat: 11.2770, lng: 76.2250 },
  { name: 'Kondotty', district: 'Malappuram', lat: 11.1450, lng: 75.9640 },
  { name: 'Tanur', district: 'Malappuram', lat: 10.9790, lng: 75.8760 },
  { name: 'Valanchery', district: 'Malappuram', lat: 10.8870, lng: 76.0730 },
  { name: 'Kottakkal', district: 'Malappuram', lat: 10.9990, lng: 76.0020 },
  { name: 'Edappal', district: 'Malappuram', lat: 10.7850, lng: 76.0100 },
  { name: 'Parappanangadi', district: 'Malappuram', lat: 11.0500, lng: 75.8610 },
  { name: 'Wandoor', district: 'Malappuram', lat: 11.1960, lng: 76.2350 },
  { name: 'Tirurangadi', district: 'Malappuram', lat: 11.0420, lng: 75.9300 },
  { name: 'Areekode', district: 'Malappuram', lat: 11.2370, lng: 76.0500 },

  // Kozhikode
  { name: 'Kozhikode', district: 'Kozhikode', lat: 11.2588, lng: 75.7804, aliases: ['Calicut'] },
  { name: 'Vadakara', district: 'Kozhikode', lat: 11.6080, lng: 75.5910, aliases: ['Badagara'] },
  { name: 'Koyilandy', district: 'Kozhikode', lat: 11.4420, lng: 75.6940, aliases: ['Quilandy'] },
  { name: 'Feroke', district: 'Kozhikode', lat: 11.1790, lng: 75.8410 },
  { name: 'Ramanattukara', district: 'Kozhikode', lat: 11.1870, lng: 75.8650 },
  { name: 'Mukkam', district: 'Kozhikode', lat: 11.3210, lng: 75.9960 },
  { name: 'Thamarassery', district: 'Kozhikode', lat: 11.4150, lng: 75.9410 },
  { name: 'Kunnamangalam', district: 'Kozhikode', lat: 11.3060, lng: 75.8790 },
  { name: 'Beypore', district: 'Kozhikode', lat: 11.1730, lng: 75.8060 },
  { name: 'Payyoli', district: 'Kozhikode', lat: 11.5170, lng: 75.6200 },

  // Wayanad
  { name: 'Kalpetta', district: 'Wayanad', lat: 11.6100, lng: 76.0830 },
  { name: 'Sulthan Bathery', district: 'Wayanad', lat: 11.6650, lng: 76.2570, aliases: ['Sultan Bathery'] },
  { name: 'Mananthavady', district: 'Wayanad', lat: 11.8020, lng: 76.0040 },
  { name: 'Vythiri', district: 'Wayanad', lat: 11.5510, lng: 76.0400 },
  { name: 'Meenangadi', district: 'Wayanad', lat: 11.6590, lng: 76.1720 },
  { name: 'Pulpally', district: 'Wayanad', lat: 11.7920, lng: 76.1640 },

  // Kannur
  { name: 'Kannur', district: 'Kannur', lat: 11.8745, lng: 75.3704, aliases: ['Cannanore'] },
  { name: 'Thalassery', district: 'Kannur', lat: 11.7480, lng: 75.4920, aliases: ['Tellicherry'] },
  { name: 'Payyanur', district: 'Kannur', lat: 12.1010, lng: 75.2050 },
  { name: 'Taliparamba', district: 'Kannur', lat: 12.0420, lng: 75.3600 },
  { name: 'Mattannur', district: 'Kannur', lat: 11.9300, lng: 75.5720 },
  { name: 'Iritty', district: 'Kannur', lat: 11.9810, lng: 75.6710 },
  { name: 'Panoor', district: 'Kannur', lat: 11.7510, lng: 75.5950 },
  { name: 'Kuthuparamba', district: 'Kannur', lat: 11.8280, lng: 75.5650 },
  { name: 'Muzhappilangad', district: 'Kannur', lat: 11.7900, lng: 75.4550 },

  // Kasaragod
  { name: 'Kasaragod', district: 'Kasaragod', lat: 12.4996, lng: 74.9869 },
  { name: 'Kanhangad', district: 'Kasaragod', lat: 12.3080, lng: 75.1060 },
  { name: 'Nileshwaram', district: 'Kasaragod', lat: 12.2590, lng: 75.1350, aliases: ['Nileshwar'] },
  { name: 'Uppala', district: 'Kasaragod', lat: 12.6800, lng: 74.9040 },
  { name: 'Manjeshwaram', district: 'Kasaragod', lat: 12.7250, lng: 74.8860 },
  { name: 'Kumbla', district: 'Kasaragod', lat: 12.5910, lng: 74.9460 },
  { name: 'Cheruvathur', district: 'Kasaragod', lat: 12.2140, lng: 75.1630 },
  { name: 'Bekal', district: 'Kasaragod', lat: 12.3920, lng: 75.0320 },
];