import { Carousel } from "react-bootstrap";
import styles from "../MainPage.module.css";
import { HOME_SHOWCASE_BARS, HOME_SHOWCASE_BONDS } from "../model/content";

const MainShowcase = () => (
  <section className={styles.carouselSection}>
    <Carousel fade interval={6000} indicators controls>
      <Carousel.Item>
        <div className={`${styles.carouselSlide} ${styles.slide1Bg}`}>
          <h2 className={styles.slideTitle}>📊 Добро пожаловать в BondBank</h2>
          <p className={styles.slideSubtitle}>
            Единая платформа для мониторинга, глубокого анализа и удобного
            управления портфелем облигаций с ведущих бирж.
          </p>
        </div>
      </Carousel.Item>
      <Carousel.Item>
        <div className={`${styles.carouselSlide} ${styles.slide2Bg}`}>
          <div className={styles.mockupWindow}>
            <h3 className={styles.mockupHeader}>📈 Каталог облигаций</h3>
            <table className={styles.showcaseMiniTable}>
              <thead>
                <tr>
                  <th>Название</th>
                  <th>ISIN</th>
                  <th>Тип</th>
                  <th>Цена</th>
                  <th>Доходность</th>
                </tr>
              </thead>
              <tbody>
                {HOME_SHOWCASE_BONDS.map((bond) => (
                  <tr key={bond.isin}>
                    <td>{bond.name}</td>
                    <td>{bond.isin}</td>
                    <td>{bond.type}</td>
                    <td>{bond.price}</td>
                    <td>{bond.yield}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Carousel.Item>
      <Carousel.Item>
        <div className={`${styles.carouselSlide} ${styles.slide3Bg}`}>
          <div className={styles.mockupWindow}>
            <h3 className={styles.mockupHeader}>💼 Аналитика портфеля</h3>
            <div className={styles.mockupGrid}>
              <div className={styles.mockupCard}>
                <div className={styles.mockupMuted}>Стоимость портфеля</div>
                <div className={styles.mockupMetric}>+ 4.2%</div>
                <div className={styles.barChart}>
                  {HOME_SHOWCASE_BARS.map((height) => (
                    <div
                      key={height}
                      className={styles.bar}
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
              </div>
              <div className={styles.mockupCard}>
                <div className={styles.mockupMuted}>Распределение по типам</div>
                <div className={styles.pieChart} />
              </div>
            </div>
          </div>
        </div>
      </Carousel.Item>
    </Carousel>
  </section>
);

export default MainShowcase;