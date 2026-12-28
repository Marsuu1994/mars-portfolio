import {classNames} from '@/components/ui/classNames';

/**
 * WePay's logo, in WePay's own colours, the same in both themes: its mark, a
 * triangle pointing left broken open at its three sides into three corner
 * strokes (blue left, green top right, grey bottom right), then its
 * lowercase wordmark, "we" in blue and "pay" in green. The wordmark is drawn
 * as outlines, on a 1000-unit em with its baseline at 0; the mark is drawn
 * on its own 100-unit square, scaled to 1200 units and centred on the
 * letters' middle.
 */
const MARK_STROKES = [
  {d: 'M45 38L16 51L45 64', className: 'stroke-wepay-blue'},
  {d: 'M51 35L80 18L77 49', className: 'stroke-wepay-green'},
  {d: 'M76 57L80 85L51 70', className: 'stroke-wepay-grey'},
];

const WE_OUTLINE =
  'M184 0 21.6 -532H133.2L246.8 -116.4L363.6 -532H464.4L581.4 -116.4L695.8 -532H807.4L645 0H525.8L414 -380.4L302.4 0ZM1102.8 12Q1025.4 12 968.8 -22.2Q912.2 -56.4 881.4 -119.1Q850.6 -181.8 850.6 -266Q850.6 -350.2 881.4 -412.4Q912.2 -474.6 968 -509.3Q1023.8 -544 1099.6 -544Q1172.2 -544 1227.3 -510.7Q1282.4 -477.4 1312.8 -414.4Q1343.2 -351.4 1343.2 -262V-235.2H961Q965.4 -157.4 1002.9 -118.3Q1040.4 -79.2 1103.6 -79.2Q1151 -79.2 1181.9 -101Q1212.8 -122.8 1225 -160.4L1335.4 -152.8Q1314.2 -78.6 1252.6 -33.3Q1191 12 1102.8 12ZM961 -315.2H1230.8Q1225.8 -386.2 1190.2 -419.9Q1154.6 -453.6 1099.6 -453.6Q1043.4 -453.6 1006.9 -418.4Q970.4 -383.2 961 -315.2Z';

const PAY_OUTLINE =
  'M75.2 150V-532H175.4L177.8 -418.2L165.6 -424Q185.6 -482.8 231.6 -513.4Q277.6 -544 338.4 -544Q416 -544 466.4 -505.6Q516.8 -467.2 541.6 -404.1Q566.4 -341 566.4 -266Q566.4 -191.2 541.5 -128Q516.6 -64.8 466.1 -26.4Q415.6 12 338 12Q297.6 12 262.6 -2.1Q227.6 -16.2 203.1 -41.6Q178.6 -67 169 -101.6L181.2 -113.6V150ZM319 -79.8Q382.6 -79.8 419.4 -129.1Q456.2 -178.4 456.2 -266Q456.2 -353.6 419.4 -402.9Q382.6 -452.2 319 -452.2Q276.6 -452.2 245.8 -431.4Q215 -410.6 198.1 -369Q181.2 -327.4 181.2 -266Q181.2 -204.6 197.7 -163Q214.2 -121.4 245.4 -100.6Q276.6 -79.8 319 -79.8ZM811.8 12Q729.2 12 679.4 -26.2Q629.6 -64.4 629.6 -132.8Q629.6 -201.6 671.1 -240.5Q712.6 -279.4 799.8 -296L982.6 -330.8Q982.6 -392.8 953.8 -423.6Q925 -454.4 868.2 -454.4Q817.4 -454.4 788.1 -431.5Q758.8 -408.6 748.2 -365.4L638.6 -372.2Q653.8 -451.8 713.6 -497.9Q773.4 -544 868.2 -544Q976.2 -544 1032.4 -486.6Q1088.6 -429.2 1088.6 -325.2V-118.4Q1088.6 -98.8 1095.5 -91.2Q1102.4 -83.6 1117.4 -83.6H1136.4V0Q1131.4 1.4 1120.2 2.3Q1109 3.2 1097.2 3.2Q1062.6 3.2 1038.4 -8Q1014.2 -19.2 1002 -44.5Q989.8 -69.8 989.8 -112.8L1000.6 -108Q992.8 -73.4 966.2 -46Q939.6 -18.6 899.5 -3.3Q859.4 12 811.8 12ZM829 -71.6Q876.8 -71.6 911.1 -90.2Q945.4 -108.8 964 -141.7Q982.6 -174.6 982.6 -216.8V-250.8L827.4 -220.8Q779.2 -211.6 759.5 -192.5Q739.8 -173.4 739.8 -142.8Q739.8 -109 763.4 -90.3Q787 -71.6 829 -71.6ZM1238.4 150V63.4H1302.8Q1330 63.4 1343.1 55.2Q1356.2 47 1363.2 28L1379.8 -15.6H1346.8L1154.6 -532H1267L1413.2 -114.4L1552.4 -532H1664.8L1452.8 61.6Q1436.6 108 1405.3 129Q1374 150 1318.4 150Z';

/** Where the wordmark starts: after the mark and a gap a fifth of its size */
const WORD_LEFT = 1440;
/** Where "pay" starts, after "we" */
const PAY_LEFT = WORD_LEFT + 1365;
/** The logo's canvas: the mark's 1200 units tall, the letters' middle at its middle */
const VIEW_BOX = '0 -872 4451 1200';

/** WePay's logo in the employer label, its mark about as tall as the name beside it */
export const WePayLogo = () => (
  <svg
    viewBox={VIEW_BOX}
    role="img"
    aria-label="WePay"
    className={classNames(
      // 30px tall on desktop, 27px on a phone, as wide as its canvas makes it
      'h-[30px] w-auto shrink-0 max-phone:h-[27px]',
    )}
  >
    <g
      transform="translate(0 -872) scale(12)"
      className="fill-none stroke-7 [stroke-linecap:round] [stroke-linejoin:round]"
    >
      {MARK_STROKES.map(({d, className}) => (
        <path key={d} d={d} className={className} />
      ))}
    </g>
    <path
      transform={`translate(${WORD_LEFT} 0)`}
      d={WE_OUTLINE}
      className="fill-wepay-blue"
    />
    <path
      transform={`translate(${PAY_LEFT} 0)`}
      d={PAY_OUTLINE}
      className="fill-wepay-green"
    />
  </svg>
);
